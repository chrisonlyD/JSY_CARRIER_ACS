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
      <el-form-item label="绑定状态" prop="bindingStatus">
        <el-select
          v-model="queryParams.bindingStatus"
          placeholder="请选择绑定状态"
          clearable

        >
          <el-option
            v-for="dict in dict.type.tb_zh_label_history_binding_status"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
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
     <el-dialog center :title="title" :visible.sync="open" width="60%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button  type="primary" icon="el-icon-printer" size="mini"  @click="submitForm1" :disabled="multiple1">打印标签</el-button>
          <el-button  type="primary" icon="el-icon-warning" size="mini"  @click="submitForm" :disabled="multiple1" key="aa">标签作废</el-button>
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
      </el-form>
    </el-dialog>
    <!-- 打印样式 -->
  <div id="printDIV"  style="display:none"  >
  <table width="600" border="0" align="center"  >
    <tr >
      <th align="center" valign="middle" colspan="2">
        产品标签
       </th>
      </tr>
  <tr align="center" valign="middle">
    <td width="50%" align="left" style="padding-left:10px;">包材组件编号:{{ form.assemblyCode }}</td>
    <th rowspan="3"  width="50%" align="left" style="padding-left:10px;"><span id="qrCodeImgId" ref="qrCodeImg" style="float:left"></span></th>
  </tr>
  <tr align="center" valign="middle" >
    <td width="50%" align="left" style="padding-left:10px;">包材组件名称：{{form.packingMaterialAssemblyName  }}</td>
  </tr>
  <tr align="center" valign="middle">
    <td width="50%" align="left" style="padding-left:10px;">供应商名称：{{ form.supplierName }}</td>
  </tr>
  <tr align="center" valign="middle">
    <td width="50%" align="left" style="padding-left:10px;">标签生产日期：{{ form.productionTime }}</td>
    <td  width="50%" align="left" style="padding-left:10px;">标签产地：{{form.origin  }}</td>
  </tr>
  <tr align="center" valign="middle">
    <td width="50%" align="left" style="padding-left:10px;">标签批次号：{{ form.lotNo }}</td>
    <td  width="50%" align="left" style="padding-left:10px;">生产班组：{{ form.productionTeam }}</td>
  </tr>
  <tr align="center" valign="middle">
    <td width="50%" align="left" style="padding-left:10px;">标签包装数量：{{ form.packingNum }}</td>
    <td  width="50%" align="left" style="padding-left:10px;">质检信息：{{ form.qualityInfo }}</td>
  </tr>
  <tr align="center" valign="middle">
    <td width="50%" align="left" style="padding-left:10px;">标签质检员：{{ form.qualityUser }}</td>
  </tr>
  </table>
</div>

  </div>
</template>

<script>
import {listHistory,getHistory,getCancel} from "@/api/system/vehicleCommonTube/history";
import QRCode from "qrcodejs2";
import { getLodop } from "@/api/system/LodopFuncs";
export default {
  name: "PackagingMaterialQuery",
  dicts: ['tb_zh_label_history_origin','tb_zh_label_history_production_team','tb_zh_label_history_binding_status','tb_zh_label_history_out_status'],
  data() {
    return {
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
        bindingStatus: null,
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
  },
  methods: {
    /** 查询载具共管列表 */
    getList() {
      this.loading = true;
      listHistory(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
          response.rows.map(item=>{
            item.supplierName="("+item.supplierName+")"+item.tbCustomer.customerName;
        });
        this.historyList =   response.rows;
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
      if(row.bindingStatus=="3"){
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
      //标签作废

      submitForm(){
        this.$modal.confirm('是否确认作废', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
              }).then(() => {
        getCancel(this.id1).then(response=>{
              this.$modal.msgSuccess("作废成功");
              this.open = false;
              this.getList();
        });
      }).catch(() => {
              });
      },
    /** 打印标签 */
    submitForm1() {
          this.$refs["form"].validate(valid => {
            if (valid) {
              this.$modal.confirm('是否确认打印', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
              }).then(() => {
          let index = null;
          for (var i = 0; i < this.form.supplierName.length; i++) {
            if (this.form.supplierName[i] == ')') {
              index = i;
            }
          }
          this.a = this.form.supplierName
          this.form.supplierName = this.form.supplierName.slice(1, index)
            this.creatQrCode()
              setTimeout(this.btnClickPrint2, 50);
              }).catch(() => {
                return ;
              });
            }
          });
    },


    btnClickPrint2(){
      this.$refs["form"].validate(valid => {
        if (valid) {
      // this.creatQrCode()
      const LODOP = getLodop()
      if (LODOP) {
        var strBodyStyle = '<style>'
        strBodyStyle += '</style>' //设置打印样式
         var strFormHtml = strBodyStyle + '<body>' +document.getElementById('printDIV').innerHTML + '</body>'   //获取打印内容
        LODOP.PRINT_INIT('')  //初始化
        LODOP.SET_PRINT_PAGESIZE(1, 0, 0, 'A4')  //设置横向
        LODOP.ADD_PRINT_HTM('1%', '1%', '98%', '98%', strFormHtml)    //设置打印内容
        LODOP.SET_PREVIEW_WINDOW(2, 0, 0, 800, 600, '')  //设置预览窗口模式和大小
        LODOP.PREVIEW()
        this.form.supplierName = this.a;
        document.getElementById("qrCodeImgId").innerHTML=''
      }
    }
      })
        return Promise.resolve("printOver")
    },
    async creatQrCode() {
        var qrcode = new QRCode(this.$refs.qrCodeImg, {
            text:"1&"+this.form.assemblyCode
                   +"&"+this.form.packingMaterialAssemblyName
                   +"&"+this.form.supplierName
                   +"&"+this.form.productionTime
                   +"&"+this.form.lotNo
                   +"&"+this.form.packingNum
                   +"&"+this.form.qualityUser
                   +"&"+this.form.origin
                   +"&"+this.form.productionTeam
                   +"&"+this.form.qualityInfo, // 需要转换为二维码的内容
            width: 100,
            height: 100,
            colorDark: '#000000',
            colorLight: '#ffffff',
            correctLevel: QRCode.CorrectLevel.L
        })
        return Promise.resolve()
    },
  }
};
</script>
