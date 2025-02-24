<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="批次号" prop="lotNo">
        <el-input
          v-model="queryParams.lotNo"
          placeholder="请输入批次号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="组件编号/名称" prop="assemblyCode" label-width="100px">
        <el-input
          v-model="queryParams.assemblyCode"
          placeholder="请输入组件编号/名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
        <el-form-item label="制单时间">
             <el-date-picker v-model="dateRange" style="width: 240px" value-format="yyyy-MM-dd" type="daterange"
          range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
    <el-table v-loading="loading" :data="historyList" >
      <el-table-column label="批次号" align="center" prop="lotNo" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"
            style="font-style:italic;text-decoration:underline;">{{ scope.row.lotNo }}</a>
        </template>
      </el-table-column>
      <el-table-column label="所属成品" align="center" prop="tbPackingFinished.tbPackingMaterialFinishedName" />
      <el-table-column label="组件NO" align="center" prop="assemblyCode" />
      <el-table-column label="组件描述" align="center" prop="tbPackingAssembly.packingMaterialAssemblyName" />
      <el-table-column label="包装数量" align="center" prop="packingNum" />
      <el-table-column label="产地" align="center" prop="origin" >
        </el-table-column>
      <el-table-column label="供应商" align="center" prop="supplierName" />
      <el-table-column label="生产日期" align="center" prop="productionTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.productionTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="绑定托盘NO" align="center" prop="bindingPalletno" />
      <el-table-column label="绑定状态" align="center" prop="bindingStatus" >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_zh_label_history_binding_status" :value="scope.row.bindingStatus"/>
        </template>
        </el-table-column>
      <el-table-column label="出库状态" align="center" prop="outStatus" >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_zh_label_history_out_status" :value="scope.row.outStatus"/>
        </template>
        </el-table-column>
      <el-table-column label="制单人" align="center" prop="createBy" />
      <el-table-column label="制单时间" align="center" prop="createTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

     <!-- 回显框 -->
     <el-dialog center :title="title" :visible.sync="open" width="50%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button  type="primary" icon="el-icon-warning" size="mini"  @click="submitForm" :disabled="multiple1" key="aa">生产出库数据</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="24" >
              <el-form-item label="组件名称" prop="packingMaterialAssemblyName" label-width="120px" >
                <el-input v-model="form.packingMaterialAssemblyName" disabled style="width:780px"/>
              </el-form-item>
            </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="组件NO" prop="assemblyCode"  label-width="120px">
            <el-input v-model="form.assemblyCode" placeholder="请选择组件NO" disabled style="width:220px"/>
          </el-form-item>
          </el-col>
          <el-col :span="12" >
              <el-form-item label="供应商" prop="supplierName" label-width="120px">
                <el-input v-model="form.supplierName" placeholder="供应商" disabled style="width:220px"/>
              </el-form-item>
            </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12" >
            <el-form-item label="批次号" prop="lotNo"  label-width="120px">
            <el-input v-model="form.lotNo" placeholder="批次号"  disabled style="width:220px" />
          </el-form-item>
          </el-col>
          <el-col :span="12" >
              <el-form-item label="产地" prop="origin"   label-width="120px">
                <el-input v-model="form.origin" placeholder="产地"  disabled style="width:220px" />
              </el-form-item>
            </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12" >
            <el-form-item label="包装数量" prop="packingNum"  label-width="120px">
            <el-input v-model="form.packingNum" placeholder="包装数量" style="width:220px"  disabled/>
          </el-form-item>
          </el-col>
          <el-col :span="12" >
            <el-form-item label="计数单位" prop="materialUnit" label-width="120px" >
            <el-input v-model="form.materialUnit" placeholder="计数单位" style="width:220px"  disabled/>
          </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12" >
            <el-form-item label="生产日期" prop="productionTime" label-width="120px">
              <el-input v-model="form.productionTime" placeholder="生产日期" style="width:220px"  disabled/>
          </el-form-item>
          </el-col>
          <el-col :span="12" >
              <el-form-item label="生产班组" prop="productionTeam" label-width="120px">
                <el-input v-model="form.productionTeam" placeholder="生产班组" style="width:220px"  disabled/>
              </el-form-item>
            </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12" >
            <el-form-item label="质检员" prop="qualityUser" label-width="120px">
              <el-input v-model="form.qualityUser" placeholder="质检员" style="width:220px"  disabled/>
          </el-form-item>
          </el-col>
          <el-col :span="12" >
              <el-form-item label="质检信息" prop="qualityInfo" label-width="120px">
                <el-input v-model="form.qualityInfo" placeholder="请输入质检信息" style="width:220px"  disabled/>
              </el-form-item>
            </el-col>
        </el-row>
        <el-row :gutter="20">
            <el-col :span="12" >
              <el-form-item label="载具NO" prop="bindingPalletno" label-width="120px" >
                <el-input v-model="form.bindingPalletno" disabled style="width:220px"/>
              </el-form-item>
            </el-col>
            <el-col :span="12" >
              <el-form-item label="目标库" prop="targetLocation" label-width="120px" >
              <el-select v-model="form.targetLocation" clearable placeholder="请选择目标库" filterable style="width:220px"  :disabled="showFlag">
                <el-option v-for="(item,index) in customerList" :label="item.customerCode" :key="item.customerCode" :value="item.customerCode"></el-option>
              </el-select>
            </el-form-item>
            </el-col>
        </el-row>
      </el-form>
    </el-dialog>


  </div>
</template>

<script>
import {listHistory,getHistory,getOut} from "@/api/system/vehicleCommonTube/history";
import { listCustomerList} from "@/api/system/customer";
export default {
  name: "PackagingOut",
  dicts: ['tb_zh_label_history_origin','tb_zh_label_history_production_team','tb_zh_label_history_binding_status','tb_zh_label_history_out_status'],
  data() {
    return {
      showFlag: false,
      customerList:[],
      id1:null,
      dateRange: [],
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple1:true,
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 载具共管表格数据
      historyList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        dateRange: [],
        pageNum: 1,
        pageSize: 10,
        labelTitle: null,
        bindingPalletno: null,
        lotNo: null,
        finishedCode: null,
        assemblyCode: null,
        materialUnit: null,
        origin: null,
        supplierName: null,
        productionTime: null,
        productionTeam: null,
        qualityUser: null,
        qualityInfo: null,
        packingNum: null,
        bindingStatus: 1,
        outStatus:0,
        targetLocation: null,
        status: null,
        companyId: null,
        packingMaterialAssemblyName:null
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
      }
    };
  },
  created() {
    this.getList();
    this.getCustomerList();
  },
  methods: {
    /** 查询载具共管列表 */
    getList() {
      this.loading = true;
      listHistory(this.addDateRange(this.queryParams, this.dateRange)).then(response => {

        response.rows.map(item=>{
        item.supplierName="("+item.supplierName+")"+item.tbCustomer.customerName;
        });
        this.historyList = response.rows;
        this.total = response.total;
        this.loading = false;

      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
      this.multiple1=true;
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        labelTitle: null,
        bindingPalletno: null,
        lotNo: null,
        finishedCode: null,
        assemblyCode: null,
        materialUnit: null,
        origin: null,
        supplierName: null,
        productionTime: null,
        productionTeam: null,
        qualityUser: null,
        qualityInfo: null,
        packingNum: null,
        bindingStatus: "0",
        targetLocation: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.dateRange = [];
      this.resetForm("queryForm");
      this.handleQuery();
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.showFlag=false;
      if(row.outStatus=="1"){
        this.showFlag=true;
      }
      if(row.outStatus=="1"){
        this.multiple1=true;
      }else{
        this.multiple1=false;
      }
      this.reset();
      const id = row.id || this.ids
      this.id1=id;
      getHistory(id).then(response => {
        this.form = response.data;
        this.form.packingMaterialAssemblyName=response.data.tbPackingAssembly.packingMaterialAssemblyName;
        this.form.supplierName="("+response.data.supplierName+")"+response.data.tbCustomer.customerName;
        this.open = true;setTimeout
        this.title = "包材标签详情";
      });
    },
    //生产出库数据

    submitForm() {
      this.$modal.confirm('是否确认出库', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        let index = null;
            for (var i = 0; i < this.form.targetLocation.length; i++) {
              if (this.form.targetLocation[i] == ')') {
                index = i;
              }
            }

      this.form.targetLocation=this.form.targetLocation.slice(1, index)
      let index1 = null;
            for (var j = 0; j < this.form.supplierName.length; j++) {
              if (this.form.supplierName[j] == ')') {
                index1 = j;
              }
            }
            this.form.supplierName=this.form.supplierName.slice(1, index1)
        getOut(this.form).then(response => {
          this.reset();
          this.$modal.msgSuccess("出库成功");
          this.open = false;
          this.getList();
        });
      }).catch(() => {
      });
    },
    //查询客户名称
    getCustomerList() {
      listCustomerList().then(response => {
        let c = [];
        for (let a = 0; a < response.data.length; a++) {
          response.data[a].customerCode = "(" + response.data[a].customerCode + ")" + response.data[a].customerName;
          if (response.data[a].customerType == "jc") {
            c.push(response.data[a]);
          }
        }
        this.customerList = c;
      });
    },

  }
};
</script>
