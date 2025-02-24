<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" label-width="68px">
    <el-tag
      v-for="tag in dynamicTags"
      :key="tag"
      :disable-transitions="false"
      style="margin-right:10px;"
      closable
      @close="handleClose(tag)">
      {{ tag }}
    </el-tag>
    <el-input
      v-if="inputVisible"
      ref="saveTagInput"
      v-model="inputValue"
      class="input-new-tag"
      size="small"
      style="margin-right:10px;"
      @blur="handleInputConfirm"
      @keyup.enter.native="handleInputConfirm"
    >
    </el-input>
    <el-button v-else class="button-new-tag" size="small" style="margin-right:10px;" @click="showInput">+ 包材组件号</el-button>
    <el-form-item label="查询类型" prop="qtype" label-width="60px">
        <el-select
          v-model="queryParams.data.qtype"
          placeholder="请选择"
          style="width: 120px"
        >
          <!-- <el-option key="1" label="循环载具" value="1" /> -->
          <el-option key="2" label="包材库存" value="2" />
        </el-select>
      </el-form-item>
    <el-form-item label="仓库号" prop="lgnum" label-width="60px">
        <el-select
          v-model="queryParams.lgnum"
          placeholder="请选择"
          style="width: 120px"
        >
          <el-option key="2100" label="包材" value="2100" />
          <!-- <el-option key="8888" label="成品" value="8888" /> -->
        </el-select>
      </el-form-item>
    <el-button icon="el-icon-search" :loading="loading" size="mini" type="primary" @click="handleQuery()">搜索</el-button>
    <el-button icon="el-icon-refresh" size="mini" @click="resetQuery()">重置</el-button>
    </el-form>

    <el-table :data="matnrs" v-loading="loading">
      <!-- <el-table-column align="center" type="selection" width="55"/> -->
      <el-table-column align="center" label="存储类型" prop="lgtyp" width="80"/>
      <el-table-column align="center" label="存储位置" prop="lgtypText" width="180"/>
      <el-table-column align="center" label="组件NO" prop="matnr" width="100"/>
      <el-table-column align="center" label="组件名称" prop="maktx" min-width="400"/>
      <el-table-column align="center" label="数量" prop="quan" width="150"/>
      <el-table-column align="center" label="供应商NO" prop="vendor" width="100"/>
      <el-table-column align="center" label="供应商名称" prop="vendorName" width="300"/>
      <el-table-column align="center" label="单位" prop="unit" width="100"/>
      <el-table-column align="center" label="响应时间" prop="responseTime" width="150">
        <template >
          <span>{{ responseTime }} </span>
        </template>
      </el-table-column>
    </el-table>
        <pagination
          :v-show="total>0"
          :limit.sync="queryParams.pageSize"
          :page.sync="queryParams.pageNum"
          :total="total"
          @pagination="getList"
        />
  </div>
</template>

<script>
import {listInquiry} from "../../../../api/system/inventoryQuery";
import loading from "element-ui/packages/loading";

export default {
  name: "InventoryQuery",
  computed: {
    loading() {
      return loading
    }
  },
  data() {
    return {
      loading: false,
      // 总条数
      total: 1,
      // 【请填写功能名称】表格数据
      inquiryList: [],
      // 查询参数
      matnr: 0,
      matnrs: [],
      responseTime: '',
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        lgnum: "2100",
        user: "ICS",
        data: {
          qtype: '2',
          matnrList: [],
        }
      },
      dynamicTags: [],
      inputVisible: false,
      inputValue: '',
    };
  },
  created() {
    // this.getList();
  },
  methods: {
    handleClose(tag) {
      this.dynamicTags.splice(this.dynamicTags.indexOf(tag), 1);
    },
    showInput() {
      this.inputVisible = true;
      this.$nextTick(_ => {
        this.$refs.saveTagInput.$refs.input.focus();
      });
    },
    handleInputConfirm() {
      // if(this.inputValue.trim()==''||this.inputValue==null){
      //   this.$modal.msgError("组件号不能为空");
      //   return;
      // }
      if (this.inputValue) {
        this.dynamicTags.push(this.inputValue);
      }
      this.inputVisible = false;
      this.inputValue = '';
    },
    // 表单重置
    reset() {
        this.matnr = null,
        this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      // if(this.dynamicTags === null || this.dynamicTags == [] || this.dynamicTags.length==0){
      //   this.$modal.msgError("组件号不能为空");
      //   return;
      // }
      let matnrListArr = []
      for(let i=0;i<this.dynamicTags.length;i++){
      let matnrObj = {'matnr': this.dynamicTags[i]};
        matnrListArr.push(matnrObj);
      }
      this.queryParams.data.matnrList = matnrListArr;
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 查询【请填写功能名称】列表 */
    getList() {
      this.loading = true;
      listInquiry(this.queryParams).then(response => {
        console.log(response)
        this.matnrs = response.data.data;
        this.responseTime = response.data.responseTime;
        this.total = response.data.data.length;
        this.loading = false;
      }).catch(() => {
        this.loading = false;
      });
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.dynamicTags=[]
      this.queryParams= {
        pageNum: 1,
        pageSize: 10,
        responseTime:'',
        lgnum: "2100",
        user: "ICS",
        data: {
          qtype: '2',
          matnrList: []
        }
      }
      this.inputVisible = false
      this.inputValue= ''
      this.handleQuery();
    },
  },


}
</script>


<style>
.el-tag + .el-tag {
  margin-left: 10px;
}

.button-new-tag {
  margin-left: 10px;
  height: 32px;
  line-height: 30px;
  padding-top: 0;
  padding-bottom: 0;
}

.input-new-tag {
  width: 90px;
  margin-left: 10px;
  vertical-align: bottom;
}
</style>
