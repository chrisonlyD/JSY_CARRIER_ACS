<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="载具NO" prop="vehicleCode">
        <el-input
          v-model="queryParams.vehicleCode"
          placeholder="请输入载具NO"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="物料NO" prop="materialCode">
        <el-input
          v-model="queryParams.materialCode"
          placeholder="请输入物料NO"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="启用状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择启用状态" clearable>
          <el-option
            v-for="dict in dict.type.tb_vehicle_status"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="同步状态" prop="syncStatus">
        <el-select v-model="queryParams.syncStatus" placeholder="请选择状态" clearable>
          <el-option
            v-for="dict in dict.type.tb_vehicle_syncstatus"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-success"
          size="mini"
          @click="submitForm"
          :disabled="multiple"
        >批量同步到SRM</el-button>
      </el-col>

      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="vehicleList" @selection-change="handleSelectionChange" :row-key="getrowkeys"  ref="table">
      <el-table-column type="selection" width="55" align="center" :reserve-selection="true"/>
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="载具NO" align="center" prop="vehicleCode" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)" style="font-style:italic;text-decoration:underline;">{{ scope.row.vehicleCode }}</a>
        </template>
      </el-table-column>
      <el-table-column label="物料NO" align="center" prop="materialCode" />
      <el-table-column label="物料名称" align="center" prop="tbMaterial.materialName" />
      <el-table-column label="长" align="center" prop="tbMaterial.materialLength" />
      <el-table-column label="宽" align="center" prop="tbMaterial.materialWidth"  />
      <el-table-column label="高" align="center" prop="tbMaterial.materialHeight"/>
      <el-table-column label="备注" align="center" prop="remark" />
      <el-table-column label="状态" align="center" prop="status" width="100px" fixed="right">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_vehicle_status" :value="scope.row.status"/>
        </template>
      </el-table-column>
      <el-table-column label="同步状态" align="center" prop="syncStatus" width="100px" fixed="right">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_vehicle_syncstatus" :value="scope.row.syncStatus"/>
        </template>
      </el-table-column>
      <el-table-column label="操作时间" align="center" prop="createTime" width="180px" fixed="right"/>
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- -----------------------------------------------------------添加或修改载具主数据对话框 ------------------------------------------------->
      <el-dialog center :title="title" :visible.sync="open" width="800px" append-to-body align="center" :close-on-click-modal ="false" @close="cancel" @submit.native.prevent >
      <el-row>
        <el-col :span="24">
          <el-button type="primary" size="mini" @click="submitForm">同步到SRM</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>

      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row>
          <el-col :span="12">
            <el-form-item label="载具NO" prop="vehicleCode" >
              <el-input v-model="form.vehicleCode" placeholder="请输入载具NO" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="物料NO" prop="materialCode">
              <el-input v-model="form.materialCode" placeholder="请选择物料NO" disabled/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="物料名称" prop="materialName">
              <el-input v-model="form.materialName" placeholder="请输入载具名称" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="长" prop="materialLength">
              <el-input v-model="form.materialLength" placeholder="请输入载具长度" disabled/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="宽" prop="materialWidth">
              <el-input v-model="form.materialWidth" placeholder="请输入载具宽度" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="高" prop="materialHeight">
              <el-input v-model="form.materialHeight" placeholder="请输入载具高度" disabled/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="备注" prop="remark">
              <el-input v-model="form.remark"  placeholder="请输入内容" disabled/>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <div slot="footer" class="dialog-footer">
      </div>
    </el-dialog>

  </div>
</template>

<script>
import { listVehicle, getVehicle, syncTransactionVehicle  } from "@/api/system/vehicle";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
export default {
  name: "VehicleUpload",
  dicts: ['tb_vehicle_status','tb_vehicle_syncstatus','sys_normal_disable'],
  data() {
    return {
      list:[]

    ,
      //     // 用户导入参数

      // 查询企业NO下拉框
      customerList: [],
      // 遮罩层
      loading: true,
      //删除按钮是否显示
      deleteFlag:false,
      //上线按钮是否显示
      vehicleOnlineFlag:false,
      //下线按钮是否显示
      vehicleOfflineFlag:false,
      //载具code列表
      vehicleCodeList:[],
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 载具主数据表格数据
      vehicleList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      //点击修改时获取本条数据ID
      currentDataId:null,
      //物料codelist
      materialCodeList:[],
      //物料materiallist
      materialList:[],
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        materialCode: null,
        vehicleCode: null,
        status: null,
        syncStatus:null,
        remark:"02"
      },
      // 查询物料参数
      queryParamsMaterial: {
        materialType: '24',
      },
      // 表单参数
      form: {
        materialName:'',
        materialLength:'',
        materialHeight:'',
        materialWidth:'',
      },
      // 表单校验
      rules: {
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    getrowkeys(row) {
    return row.id
},
    /** 查询载具主数据列表 */
    getList() {
      this.loading = true;
      listVehicle(this.queryParams).then(response => {
        this.vehicleList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.deleteFlag = false;
      this.vehicleOnlineFlag = false;
      this.vehicleOfflineFlag = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        materialCode: null,
        vehicleCode: null,
        onlineTime: null,
        offlineTime: null,
        status: null,
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null,
        syncStatus:null
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length !== 1
      this.multiple = !selection.length
      this.list=selection
    },

    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      this.deleteFlag = true;
      const id = row.id || this.ids
      this.currentDataId = id;
      getVehicle(id).then(response => {
        this.form = response.data;
        this.form.materialName = response.data.tbMaterial.materialName;
        this.form.materialLength = response.data.tbMaterial.materialLength;
        this.form.materialWidth = response.data.tbMaterial.materialWidth;
        this.form.materialHeight = response.data.tbMaterial.materialHeight;
        this.form.materialCode = this.form.materialCode + "(" +this.form.materialName + ")";
        if (this.form.status == 0){
          this.vehicleOfflineFlag = true;
        }else {
          this.vehicleOnlineFlag = true;
        }
        this.open = true;
        this.title = "同步到SRM";
      });
      this.list=[row];
    },
    /** 提交按钮 */
    submitForm() {
        this.$modal.confirm('是否确认同步', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        // for(let a =0;a<this.list.length;a++){
        //   if(this.list[a].syncStatus==1){
        //     this.$modal.msgError("操作失败,选中数据已同步");
        //    return ;
        //   }
        // }
        syncTransactionVehicle(this.list).then(response => {
            this.$modal.msgSuccess("同步结束");
            this.open = false;
            this.getList();
            this.$nextTick(()=>{
            this.$refs.table.clearSelection(); //清除之前的选中状态
            })
          });

        }).catch(() => {
      });
    },
  }
};
</script>
